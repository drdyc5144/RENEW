// redux/authSlice.js
import { createSlice } from "@reduxjs/toolkit";

// ========== PERSISTENCE HELPERS ==========
// Safely grab tokens and IDs from localStorage on application boot
const storedToken =
  localStorage.getItem("userToken") ||
  localStorage.getItem("token") ||
  localStorage.getItem("vendorToken");
const storedClientId = localStorage.getItem("clientId");
const hasVendorToken = !!localStorage.getItem("vendorToken");

// Get vendor ID from localStorage if available
const storedVendorId = localStorage.getItem("vendorId");

const authSlice = createSlice({
  name: "auth",
  initialState: {
    // Client State - Re-hydrated dynamically from localStorage on reload
    loggedInUser: storedClientId
      ? { id: storedClientId, _id: storedClientId }
      : null,
    userToken: storedToken || null,
    loading: false,
    error: null,
    isAuthenticated: !!storedToken || hasVendorToken,

    // Vendor State
    vendorDetails: storedVendorId
      ? { id: storedVendorId, _id: storedVendorId }
      : null,
    isVendor: hasVendorToken,

    // For tracking which centre is currently selected
    selectedCentreId: localStorage.getItem("selectedCentreId") || null,
  },
  reducers: {
    // ========== CLIENT AUTH REDUCERS ==========
    setUserDetails: (state, action) => {
      state.loggedInUser = action.payload;
      state.vendorDetails = null;
      state.isVendor = false;
      state.isAuthenticated = true;
      // Store client ID in localStorage
      const clientId = action.payload?.id || action.payload?._id;
      if (clientId) {
        localStorage.setItem("clientId", clientId);
      }
    },
    updateToken: (state, action) => {
      state.userToken = action.payload;
      if (action.payload) {
        localStorage.setItem("token", action.payload);
        localStorage.setItem("userToken", action.payload);
        localStorage.removeItem("vendorToken");
        localStorage.removeItem("vendorId");
        state.isAuthenticated = true;
        state.isVendor = false;
      } else {
        localStorage.removeItem("token");
        localStorage.removeItem("userToken");
        state.isAuthenticated = false;
      }
    },
    loginSuccess: (state) => {
      state.isAuthenticated = true;
      state.loading = false;
      state.error = null;
    },
    logout: (state) => {
      state.loggedInUser = null;
      state.userToken = null;
      state.vendorDetails = null;
      state.isVendor = false;
      state.isAuthenticated = false;
      state.selectedCentreId = null;
      localStorage.removeItem("token");
      localStorage.removeItem("userToken");
      localStorage.removeItem("vendorToken");
      localStorage.removeItem("clientId");
      localStorage.removeItem("vendorId");
      localStorage.removeItem("selectedCentreId");
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },

    // ========== CLIENT OTP REDUCERS ==========
    resendOTP: (state) => {
      state.loading = true;
    },
    resendOTPSuccess: (state) => {
      state.loading = false;
      state.error = null;
    },
    resendOTPFail: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    verifyAdmin: (state) => {
      state.loading = true;
    },
    verifyAdminSuccess: (state) => {
      state.loading = false;
      state.error = null;
    },
    verifyAdminFail: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // ========== VENDOR AUTH REDUCERS ==========
    setVendorDetails: (state, action) => {
      state.vendorDetails = action.payload;
      state.loggedInUser = action.payload;
      state.isVendor = true;
      state.isAuthenticated = true;

      // Store vendor ID in localStorage
      const vendorId = action.payload?.id || action.payload?._id;
      if (vendorId) {
        localStorage.setItem("vendorId", vendorId);
      }
    },
    updateVendorToken: (state, action) => {
      state.userToken = action.payload;
      if (action.payload) {
        localStorage.setItem("token", action.payload);
        localStorage.setItem("vendorToken", action.payload);
        localStorage.removeItem("userToken");
        localStorage.removeItem("clientId");
        state.isAuthenticated = true;
        state.isVendor = true;
      } else {
        localStorage.removeItem("token");
        localStorage.removeItem("vendorToken");
        state.isAuthenticated = false;
      }
    },
    vendorLogout: (state) => {
      state.vendorDetails = null;
      state.loggedInUser = null;
      state.userToken = null;
      state.isVendor = false;
      state.isAuthenticated = false;
      state.selectedCentreId = null;
      localStorage.removeItem("token");
      localStorage.removeItem("vendorToken");
      localStorage.removeItem("clientId");
      localStorage.removeItem("vendorId");
      localStorage.removeItem("selectedCentreId");
    },

    // ========== VENDOR OTP REDUCERS ==========
    vendorResendOTP: (state) => {
      state.loading = true;
    },
    vendorResendOTPSuccess: (state) => {
      state.loading = false;
      state.error = null;
    },
    vendorResendOTPFail: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    vendorVerifyOTP: (state) => {
      state.loading = true;
    },
    vendorVerifyOTPSuccess: (state) => {
      state.loading = false;
      state.error = null;
    },
    vendorVerifyOTPFail: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },

    // ========== CENTRE SELECTION REDUCER ==========
    selectCentre: (state, action) => {
      state.selectedCentreId = action.payload;
      if (action.payload) {
        localStorage.setItem("selectedCentreId", action.payload);
      } else {
        localStorage.removeItem("selectedCentreId");
      }
    },
  },
});

export const {
  // Client Actions
  setUserDetails,
  updateToken,
  logout,
  setLoading,
  setError,
  clearError,
  resendOTP,
  resendOTPSuccess,
  resendOTPFail,
  verifyAdmin,
  verifyAdminSuccess,
  verifyAdminFail,
  loginSuccess,
  // Vendor Actions
  setVendorDetails,
  updateVendorToken,
  vendorLogout,
  vendorResendOTP,
  vendorResendOTPSuccess,
  vendorResendOTPFail,
  vendorVerifyOTP,
  vendorVerifyOTPSuccess,
  vendorVerifyOTPFail,
  // Centre Selection
  selectCentre,
} = authSlice.actions;

// ========== SELECTORS ==========
export const selectVendorId = (state) =>
  state.auth.vendorDetails?.id ||
  state.auth.vendorDetails?._id ||
  localStorage.getItem("vendorId");

export const selectIsVendor = (state) => state.auth.isVendor;
export const selectVendorDetails = (state) => state.auth.vendorDetails;
export const selectSelectedCentreId = (state) => state.auth.selectedCentreId;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;

export default authSlice.reducer;
