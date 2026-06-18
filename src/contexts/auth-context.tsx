"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { createClient } from "@/lib/supabase/client";
import type { UserRole } from "@/types";
import type { Session } from "@supabase/supabase-js";

interface AuthUser {
  id: string;
  walletAddress: string;
  role: UserRole;
  fullName: string;
  email?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  session: Session | null;
  isLoading: boolean;
  isConnecting: boolean;
  connectWallet: () => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

interface RegisterData {
  walletAddress: string;
  role: UserRole;
  fullName: string;
  dateOfBirth?: string;
  gender?: string;
  specialization?: string;
  licenseNumber?: string;
  hospital?: string;
  phone?: string;
  email?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  // Derive deterministic password from wallet address using HMAC
  // Note: This uses a client-side secret for password derivation.
  // In production, consider server-side verification instead.
  const derivePassword = useCallback(async (walletAddress: string): Promise<string> => {
    const secretKey = process.env.NEXT_PUBLIC_AUTH_SECRET || "medchain-fallback-dev-key";
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secretKey),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const signature = await crypto.subtle.sign(
      "HMAC",
      key,
      encoder.encode(walletAddress.toLowerCase())
    );
    const hashArray = new Uint8Array(signature);
    return Array.from(hashArray)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, 32);
  }, []);

  // Fetch user profile from database
  const fetchUserProfile = useCallback(
    async (walletAddress: string): Promise<AuthUser | null> => {
      // Check patients table
      const { data: patient } = await supabase
        .from("patients")
        .select("id, full_name, email")
        .eq("wallet_address", walletAddress.toLowerCase())
        .single();

      if (patient) {
        return {
          id: patient.id,
          walletAddress: walletAddress.toLowerCase(),
          role: "patient",
          fullName: patient.full_name,
          email: patient.email,
        };
      }

      // Check doctors table
      const { data: doctor } = await supabase
        .from("doctors")
        .select("id, full_name, email")
        .eq("wallet_address", walletAddress.toLowerCase())
        .single();

      if (doctor) {
        return {
          id: doctor.id,
          walletAddress: walletAddress.toLowerCase(),
          role: "doctor",
          fullName: doctor.full_name,
          email: doctor.email,
        };
      }

      // Check admin wallet from environment
      const adminWallet = process.env.NEXT_PUBLIC_ADMIN_WALLET?.toLowerCase();
      if (adminWallet && walletAddress.toLowerCase() === adminWallet) {
        return {
          id: "admin-001",
          walletAddress: walletAddress.toLowerCase(),
          role: "admin",
          fullName: "Admin",
        };
      }

      return null;
    },
    [supabase]
  );

  // Sign in with wallet
  const signInWithWallet = useCallback(
    async (walletAddress: string): Promise<boolean> => {
      const email = `${walletAddress.toLowerCase()}@medchain.auth`;
      const password = await derivePassword(walletAddress);

      // Try sign in first
      const { data: signInData, error: signInError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (signInData.session) {
        setSession(signInData.session);
        const profile = await fetchUserProfile(walletAddress);
        if (profile) {
          setUser(profile);
        }
        return true;
      }

      // If sign in fails, try sign up
      if (signInError) {
        const { data: signUpData, error: signUpError } =
          await supabase.auth.signUp({
            email,
            password,
            options: {
              data: {
                wallet_address: walletAddress.toLowerCase(),
              },
            },
          });

        if (signUpData.session) {
          setSession(signUpData.session);
          return true;
        }

        if (signUpError) {
          console.error("Sign up error:", signUpError);
          return false;
        }
      }

      return false;
    },
    [supabase, derivePassword, fetchUserProfile]
  );

  // Connect MetaMask wallet
  const connectWallet = useCallback(async () => {
    setIsConnecting(true);
    setError(null);

    try {
      // Check if MetaMask is installed
      if (typeof window === "undefined" || !window.ethereum) {
        throw new Error("Vui lòng cài đặt MetaMask để tiếp tục");
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      if (!accounts || !Array.isArray(accounts) || accounts.length === 0) {
        throw new Error("Không thể kết nối MetaMask");
      }

      const walletAddress = accounts[0];

      // Sign message for verification
      const message = `Xác thực đăng nhập MedChain\n\nVí: ${walletAddress}\nThời gian: ${new Date().toISOString()}\n\nKý để xác nhận quyền sở hữu ví.`;

      const signature = await window.ethereum.request({
        method: "personal_sign",
        params: [message, walletAddress],
      });

      if (!signature) {
        throw new Error("Bạn cần ký message để xác thực");
      }

      // Sign in with Supabase
      const signedIn = await signInWithWallet(walletAddress);

      if (!signedIn) {
        throw new Error("Đăng nhập thất bại. Vui lòng thử lại.");
      }

      // Create audit log
      await supabase.from("audit_logs").insert({
        wallet_address: walletAddress.toLowerCase(),
        action: "login",
        metadata: { method: "metamask" },
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Không thể kết nối MetaMask";
      setError(message);
      throw err;
    } finally {
      setIsConnecting(false);
    }
  }, [supabase, signInWithWallet]);

  // Register new user
  const register = useCallback(
    async (data: RegisterData) => {
      setIsConnecting(true);
      setError(null);

      try {
        const { walletAddress, role, ...profileData } = data;

        // Sign in with Supabase first
        const signedIn = await signInWithWallet(walletAddress);
        if (!signedIn) {
          throw new Error("Đăng ký thất bại");
        }

        // Create profile in database
        if (role === "patient") {
          const { error: insertError } = await supabase.from("patients").insert({
            wallet_address: walletAddress.toLowerCase(),
            full_name: profileData.fullName,
            date_of_birth: profileData.dateOfBirth || "2000-01-01",
            gender: profileData.gender || "Nam",
            phone: profileData.phone,
            email: profileData.email,
          });

          if (insertError) {
            throw new Error("Không thể tạo hồ sơ bệnh nhân");
          }

          setUser({
            id: crypto.randomUUID(),
            walletAddress: walletAddress.toLowerCase(),
            role: "patient",
            fullName: profileData.fullName,
          });
        } else if (role === "doctor") {
          const { error: insertError } = await supabase.from("doctors").insert({
            wallet_address: walletAddress.toLowerCase(),
            full_name: profileData.fullName,
            specialization: profileData.specialization || "Tổng quát",
            license_number: profileData.licenseNumber || `VN-${Date.now()}`,
            hospital: profileData.hospital,
            phone: profileData.phone,
            email: profileData.email,
          });

          if (insertError) {
            throw new Error("Không thể tạo hồ sơ bác sĩ");
          }

          setUser({
            id: crypto.randomUUID(),
            walletAddress: walletAddress.toLowerCase(),
            role: "doctor",
            fullName: profileData.fullName,
          });
        }
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Đăng ký thất bại";
        setError(message);
        throw err;
      } finally {
        setIsConnecting(false);
      }
    },
    [supabase, signInWithWallet]
  );

  // Logout
  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    window.location.href = "/login";
  }, [supabase]);

  // Clear error
  const clearError = useCallback(() => setError(null), []);

  // Initialize session on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession();

        if (currentSession) {
          setSession(currentSession);

          // Get wallet address from user metadata
          const walletAddress =
            currentSession.user.user_metadata?.wallet_address;

          if (walletAddress) {
            const profile = await fetchUserProfile(walletAddress);
            if (profile) {
              setUser(profile);
            }
          }
        }
      } catch (err) {
        console.error("Auth initialization error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, currentSession) => {
      setSession(currentSession);

      if (currentSession) {
        const walletAddress =
          currentSession.user.user_metadata?.wallet_address;

        if (walletAddress) {
          const profile = await fetchUserProfile(walletAddress);
          if (profile) {
            setUser(profile);
          }
        }
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, fetchUserProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isConnecting,
        connectWallet,
        register,
        logout,
        error,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
