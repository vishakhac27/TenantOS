
import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import { getBranding } from "../services/brandingService";

const BrandingContext = createContext(null);

const defaultBranding = {
  companyName: "",
  logoUrl: "",
  primaryColor: "#2563eb",
  secondaryColor: "#1e293b",
};

export function BrandingProvider({ children }) {
  const [branding, setBranding] = useState(defaultBranding);
  const [loading, setLoading] = useState(false);

  const fetchBranding = async () => {
    const token = localStorage.getItem("tenantos_access_token");

    if (!token) {
      setBranding(defaultBranding);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const data = await getBranding();

      setBranding({
        ...defaultBranding,
        ...data,
      });
    } catch (error) {
      console.error("Failed to load branding:", error);
      setBranding(defaultBranding);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranding();
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty(
      "--primary-color",
      branding.primaryColor
    );

    document.documentElement.style.setProperty(
      "--secondary-color",
      branding.secondaryColor
    );
  }, [branding.primaryColor, branding.secondaryColor]);

  const updateBranding = (updatedData) => {
    setBranding((prev) => ({
      ...prev,
      ...updatedData,
    }));
  };

  return React.createElement(
    BrandingContext.Provider,
    {
      value: {
        branding,
        loading,
        updateBranding,
        refreshBranding: fetchBranding,
      },
    },
    children
  );
}

export function useBranding() {
  const context = useContext(BrandingContext);

  if (!context) {
    throw new Error("useBranding must be used inside BrandingProvider");
  }

  return context;
}
