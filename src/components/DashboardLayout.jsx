import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Sidebar from "./Sidebar";
import { getVendorTouristCenters } from "../redox/apiSlice";
import {
  clearPersistedCentreId,
  persistCentreId,
  resolveCentreId,
  resolveCentreIdFromSources,
} from "../utils/vendorCentre";

const DashboardLayout = () => {
  const dispatch = useDispatch();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { vendorDetails } = useSelector((state) => state.auth);
  const { vendorCentres } = useSelector((state) => state.api);

  const vendorId =
    vendorDetails?.id ||
    vendorDetails?._id ||
    vendorDetails?.vendorId ||
    localStorage.getItem("vendorId");

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const existingCentreId = resolveCentreId(vendorCentres);
    if (existingCentreId) {
      persistCentreId(existingCentreId);
    }

    if (!vendorId || vendorCentres?.length > 0) return;

    dispatch(getVendorTouristCenters(vendorId))
      .unwrap()
      .then((response) => {
        const centres =
          response?.data || response?.tourists || response?.centres || response || [];
        const centreId = resolveCentreIdFromSources(centres);

        if (centreId) {
          persistCentreId(centreId);
        } else {
          clearPersistedCentreId();
        }
      })
      .catch((error) => {
        console.warn("Unable to load vendor centres:", error);
      });
  }, [dispatch, vendorCentres, vendorId]);

  return (
    <div className="dashboard">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />
      <div className="dashboard-content">
        <Outlet context={{ openMobileMenu: () => setMobileMenuOpen(true) }} />
      </div>
    </div>
  );
};

export default DashboardLayout;
