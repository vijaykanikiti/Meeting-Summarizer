
import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser =
            localStorage.getItem("meeting-user") ||
            sessionStorage.getItem("meeting-user");

        return savedUser ? JSON.parse(savedUser) : null;
    });

    const login = (userData, rememberMe) => {
        const userInfo = {
            ...userData,
            loggedIn: true
        };

        localStorage.removeItem("meeting-user");
        sessionStorage.removeItem("meeting-user");

        if (rememberMe) {
            localStorage.setItem("meeting-user", JSON.stringify(userInfo));
        } else {
            sessionStorage.setItem("meeting-user", JSON.stringify(userInfo));
        }

        setUser(userInfo);
    };

    const logout = () => {
        localStorage.removeItem("meeting-user");
        sessionStorage.removeItem("meeting-user");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
