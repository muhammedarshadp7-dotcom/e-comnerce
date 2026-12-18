
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import Navbar from "../components/Navbar";
import Hero from "../components/Hero";
import NewArrivals from "../components/NewArrivals";
import Collections from "../components/Collections";
import PromoBanner from "../components/PromoBanner";
import Reviews from "../components/Reviews";
import Footer from "../components/Footer";
import "../styles/Home.css";
function Home() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const sectionId = location.hash.substring(1);

      const section = document.getElementById(sectionId);

      if (section) {
        section.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
  }, [location]);

  return (
    <>
      <Navbar />
      <Hero />

      <section id="new-arrivals">
        <NewArrivals />
      </section>

      <section id="collections">
        <Collections />
      </section>

      <PromoBanner />

      <section id="reviews">
        <Reviews />
      </section>

      <div id="contact">
        <Footer />
      </div>
    </>
  );
}

export default Home;
