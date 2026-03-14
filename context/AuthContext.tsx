import React, { createContext, useContext, useState, useEffect } from 'react';

type UserSession = {
  username: string;
  phone: string;
  gender: string;
  age: string;
};

// In-memory mock database
const mockDatabase: Record<string, any> = {};

interface AuthContextType {
  user: UserSession | null;
  isLoading: boolean;
  
  // Holds the action we are waiting to verify
  pendingAction: { type: 'login' | 'signup', data: any } | null;
  
  requestLoginOtp: (phone: string) => Promise<boolean>;
  requestSignupOtp: (username: string, gender: string, age: string, phone: string) => Promise<boolean>;
  verifyOtp: (otp: string) => Promise<boolean>;
  
  updateProfile: (username: string, age: string) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserSession | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState<{ type: 'login' | 'signup', data: any } | null>(null);

  useEffect(() => {
    setIsLoading(false);
  }, []);

  const requestLoginOtp = async (phone: string) => {
    try {
      const formattedPhone = (phone.length === 10 && !phone.startsWith('+')) ? `+91${phone}` : phone;

      const account = mockDatabase[`account_${formattedPhone}`];
      if (!account) {
        alert('No account found with this phone number. Please sign up.');
        return false;
      }
      
      console.log(`[SIMULATED SMS] Sent OTP 1234 to ${formattedPhone}`);
      setPendingAction({ type: 'login', data: { phone: formattedPhone } });
      return true;
    } catch (e: any) {
      console.error('Login error', e);
      alert('Could not send OTP.');
      return false;
    }
  };

  const requestSignupOtp = async (username: string, gender: string, age: string, phone: string) => {
    try {
      const formattedPhone = (phone.length === 10 && !phone.startsWith('+')) ? `+91${phone}` : phone;

      if (mockDatabase[`account_${formattedPhone}`]) {
        alert('An account with this phone number already exists. Please log in.');
        return false;
      }

      console.log(`[SIMULATED SMS] Sent OTP 1234 to ${formattedPhone}`);
      setPendingAction({
        type: 'signup',
        data: { username, gender, age, phone: formattedPhone }
      });
      
      return true;
    } catch (e: any) {
      console.error('Signup error', e);
      alert('Could not send OTP.');
      return false;
    }
  };

  const verifyOtp = async (otp: string) => {
    try {
      if (otp !== '1234') {
        alert('Invalid OTP. Please enter 1234.');
        return false;
      }

      if (!pendingAction) {
        alert('No pending authentication found.');
        return false;
      }

      const { type, data } = pendingAction;
      const phone = data.phone;

      if (type === 'signup') {
        const { username, gender, age } = data;
        const newAccount = { username, gender, age, phone };
        mockDatabase[`account_${phone}`] = newAccount;
        setUser(newAccount);
      } else if (type === 'login') {
        const account = mockDatabase[`account_${phone}`];
        setUser(account);
      }

      setPendingAction(null);
      return true;
    } catch (e: any) {
      console.error('OTP verification error', e);
      alert('Verification failed.');
      return false;
    }
  };

  const updateProfile = async (username: string, age: string) => {
    try {
      if (!user) return false;
      
      const phone = user.phone;
      const account = mockDatabase[`account_${phone}`];
      
      if (account) {
        account.username = username;
        account.age = age;
        
        const updatedSession = { ...user, username, age };
        setUser(updatedSession);
        return true;
      }
    } catch (e) {
      console.error('Update profile error', e);
    }
    return false;
  };

  const logout = async () => {
    try {
      setUser(null);
    } catch (e) {
      console.error('Logout error', e);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, pendingAction, requestLoginOtp, requestSignupOtp, verifyOtp, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
