
import React, {
    createContext,
    useContext,
    useState
} from "react";

import { loginUser } from "../api/userApi";
import API_BASE_URL from "../api/config";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        try {
            const savedUser =
                localStorage.getItem("meeting-user") ||
                sessionStorage.getItem("meeting-user");

            return savedUser ? JSON.parse(savedUser) : null;

        } catch (error) {
            console.error("Unable to read saved user:", error);
            return null;
        }
    });

    // Common function to save authenticated user
    const saveUser = (userInfo, rememberMe = true) => {

        if (!userInfo || !userInfo.id || !userInfo.role) {
            throw new Error("Invalid login response received.");
        }

        const normalizedRole = String(userInfo.role).toUpperCase();

        if (!["ADMIN", "ORGANIZER", "MEMBER"].includes(normalizedRole)) {
            throw new Error("Your account has an unsupported role.");
        }

        const authenticatedUser = {
            ...userInfo,
            id: userInfo.id,
            userId: userInfo.id,
            name: userInfo.name || "User",
            email: userInfo.email,
            role: normalizedRole.toLowerCase(),
            loggedIn: true
        };

        localStorage.removeItem("meeting-user");
        sessionStorage.removeItem("meeting-user");

        if (rememberMe) {
            localStorage.setItem(
                "meeting-user",
                JSON.stringify(authenticatedUser)
            );
        } else {
            sessionStorage.setItem(
                "meeting-user",
                JSON.stringify(authenticatedUser)
            );
        }

        setUser(authenticatedUser);

        return authenticatedUser;
    };

    // Normal email/password login
    const login = async (
        email,
        password,
        rememberMe = true
    ) => {

        const response = await loginUser({
            email: email.trim(),
            password
        });

        const userInfo =
            response?.user ||
            response?.data?.user ||
            response?.data ||
            response;

        return saveUser(userInfo, rememberMe);
    };

    // Google login
    const loginWithGoogle = async (rememberMe = true) => {

        const response = await fetch(
            `${API_BASE_URL}/api/users/google-session`,
            {
                method: "GET",
                credentials: "include"
            }
        );

        if (!response.ok) {
            throw new Error(
                "Unable to retrieve Google login session. Please try again."
            );
        }

        const userInfo = await response.json();

        return saveUser(userInfo, rememberMe);
    };

    // Logout
    const logout = () => {

        localStorage.removeItem("meeting-user");
        sessionStorage.removeItem("meeting-user");

        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                login,
                loginWithGoogle,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
