import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function Layout() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  return (
    <div className="site">
      <Navbar />
      <main className="site-main" key={location.pathname}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
