import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { getTechnicianById } from "../api/technicianApi";

function TechnicianProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [technician, setTechnician] = useState(null);
  const [bookings, setBookings] = useState([]);

  // ✅ Restore form data when coming back
  const savedForm = location.state?.formData;

  // 🔥 Fetch technician details
  useEffect(() => {
    const fetchTech = async () => {
      try {
        const data = await getTechnicianById(id);
        setTechnician(data);
      } catch (err) {
        console.error("Error fetching technician:", err);
      }
    };
    fetchTech();
  }, [id]);

  // 🔥 Fetch completed bookings (for gallery)
  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await axios.get(
          `http://localhost:5000/api/bookings/technician/${id}`
        );
        setBookings(res.data || []);
      } catch (err) {
        console.error("Error fetching bookings:", err);
      }
    };

    fetchBookings();
  }, [id]);

  if (!technician) return <div>Loading...</div>;

  return (
    <div className="profile-page">

      {/* 🔥 PROFILE CARD */}
      <div className="profile-card">
        <img
          src={`https://ui-avatars.com/api/?name=${technician.name}`}
          alt="avatar"
          className="profile-img"
        />

        <h2>{technician.name}</h2>
        <p className="email">{technician.email}</p>

        <p>⭐ {technician.rating || 0}</p>
        <p>{technician.experience} yrs experience</p>

        {/* 🏷 Skills */}
        <div className="skills">
          {technician.skills?.map((skill, i) => (
            <span key={i} className="skill-badge">{skill}</span>
          ))}
        </div>

        {/* 🔥 BOOK BUTTON (PRESERVE FORM DATA) */}
        <button
          className="btn-glass"
          onClick={() =>
            navigate("/booking", {
              state: {
                selectedTechnician: technician,
                service: technician.skills?.[0] || "Service",
                formData: savedForm // 🔥 restore form
              }
            })
          }
        >
          Book This Technician
        </button>
      </div>

      {/* 🔥 WORK GALLERY */}
      <div className="gallery">
        {bookings.length > 0 ? (
          bookings.map((b) => (
            <div key={b._id} className="gallery-card">

              <div className="compare-container">

                {/* AFTER IMAGE */}
                {b.completionImage && (
                  <img
                    src={`http://localhost:5000/uploads/${b.completionImage}`}
                    className="after-img"
                    alt="after"
                  />
                )}

                {/* BEFORE IMAGE */}
                {b.problemImage && (
                  <div className="before-wrapper">
                    <img
                      src={`http://localhost:5000/uploads/${b.problemImage}`}
                      className="before-img"
                      alt="before"
                    />
                  </div>
                )}

                {/* SLIDER */}
                <input
                  type="range"
                  min="0"
                  max="100"
                  defaultValue="50"
                  className="slider"
                  onChange={(e) => {
                    const wrapper =
                      e.target.parentElement.querySelector(".before-wrapper");
                    if (wrapper) {
                      wrapper.style.width = e.target.value + "%";
                    }
                  }}
                />

                <span className="label before">Before</span>
                <span className="label after">After</span>

              </div>

            </div>
          ))
        ) : (
          <p style={{ color: "gray", marginTop: "20px" }}>
            No work uploaded yet
          </p>
        )}
      </div>

    </div>
  );
}

export default TechnicianProfile;