import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { createBooking } from "../api/bookingApi";
import { getTechnicians } from "../api/technicianApi";

function Booking() {
  const location = useLocation();
  const navigate = useNavigate();

  const selectedTechFromProfile = location.state?.selectedTechnician;
  const savedForm = location.state?.formData;
  const service = location.state?.service || "Service";

  const [image, setImage] = useState(null);
  const [selectedTech, setSelectedTech] = useState(
    selectedTechFromProfile || savedForm?.selectedTech || null
  );
  const [selectedDate, setSelectedDate] = useState(
    savedForm?.selectedDate || ""
  );
  const [selectedHour, setSelectedHour] = useState("12");
  const [selectedMinute, setSelectedMinute] = useState("00");
  const [selectedPeriod, setSelectedPeriod] = useState("AM");
  const [address, setAddress] = useState(savedForm?.address || "");
  const [search, setSearch] = useState("");
  const [technicians, setTechnicians] = useState([]);
  const [loading, setLoading] = useState(true);

  // 👤 USER
  const user = (() => {
    const userData = localStorage.getItem("user");
    return userData ? JSON.parse(userData) : null;
  })();

  // 🔥 FETCH TECHNICIANS
  useEffect(() => {
    const fetchTechnicians = async () => {
      try {
        const data = await getTechnicians();
        setTechnicians(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
        setTechnicians([]);
      } finally {
        setLoading(false);
      }
    };
    fetchTechnicians();
  }, []);

  // 🔁 RESTORE FORM
  useEffect(() => {
    if (savedForm) {
      setSelectedTech(savedForm.selectedTech);
      setSelectedDate(savedForm.selectedDate);
      setAddress(savedForm.address);
    }
  }, [savedForm]);

  // 🔁 FROM PROFILE
  useEffect(() => {
    if (selectedTechFromProfile) {
      setSelectedTech(selectedTechFromProfile);
    }
  }, [selectedTechFromProfile]);

  // 🔍 FILTER
  const filteredTechs = technicians
    .filter((tech) =>
      (tech.name || "").toLowerCase().includes(search.toLowerCase())
    )
    .map((tech, index) => ({
      ...tech,
      displayPrice: tech.price || (1000 + (index * 850) % 4001),
    }));

  // ⏰ TIME
  const getFormattedTime = () => {
    return `${selectedHour}:${selectedMinute} ${selectedPeriod}`;
  };

  // ✅ SAVE FORM (ONLY ONE FUNCTION)
  const saveFormState = () => {
    return {
      selectedTech,
      selectedDate,
      address,
    };
  };

  // ✅ BOOKING
  const handleBooking = async () => {
    if (!selectedTech || !selectedDate || !address) {
      alert("Please fill all fields");
      return;
    }

    if (!user) {
      alert("Please login first");
      navigate("/login");
      return;
    }

    try {
      const formData = new FormData();

      formData.append("user", user._id || user.id);
      formData.append("service", service);
      formData.append("technician", selectedTech._id);
      formData.append("date", selectedDate);
      formData.append("time", getFormattedTime());
      formData.append("address", address);
      formData.append("price", selectedTech.displayPrice || 1000);

      if (image) {
        formData.append("problemImage", image);
      }

      await createBooking(formData);

      alert("Booking Successful ✅");

      navigate("/dashboard");
    } catch (error) {
      console.error(error);
      alert("Booking failed ❌");
    }
  };

  if (loading) {
    return <div className="loading">Loading technicians...</div>;
  }

  return (
    <div className="booking-page">
      {/* FORM */}
      <div className="booking-form">
        <h2>Book {service}</h2>

        <label>Select Date</label>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => setSelectedDate(e.target.value)}
        />

        <label>Select Time</label>
        <div style={{ display: "flex", gap: "10px" }}>
          <select value={selectedHour} onChange={(e) => setSelectedHour(e.target.value)}>
            {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
              <option key={h}>{h}</option>
            ))}
          </select>

          <select value={selectedMinute} onChange={(e) => setSelectedMinute(e.target.value)}>
            <option value="00">00</option>
            <option value="15">15</option>
            <option value="30">30</option>
            <option value="45">45</option>
          </select>

          <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)}>
            <option>AM</option>
            <option>PM</option>
          </select>
        </div>

        <label>Service Address</label>
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />

        {/* PREMIUM IMAGE */}
        <div className="image-upload">
          <label className="upload-box">
            {!image ? (
              <div>
                <p>📸 Upload Problem Image</p>
                <span>Click to upload</span>
              </div>
            ) : (
              <div className="preview-container">
                <img
                  src={URL.createObjectURL(image)}
                  className="preview-img"
                  alt="preview"
                />
                <button
                  className="remove-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    setImage(null);
                  }}
                >
                  ✖
                </button>
              </div>
            )}

            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => setImage(e.target.files[0])}
            />
          </label>
        </div>

        <input
          type="text"
          placeholder="Search Technician..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* TECH GRID */}
      <div className="tech-grid">
        {filteredTechs.map((tech) => (
          <div
            key={tech._id}
            className={`tech-card ${
              selectedTech?._id === tech._id ? "active" : ""
            }`}
            onClick={() => setSelectedTech(tech)}
          >
            <h4>{tech.name}</h4>
            <p>⭐ {tech.rating || 0}</p>
            <p>{tech.experience} yrs exp</p>
            <p>₹{tech.displayPrice}</p>

            <button
              className="btn-glass"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/technician/${tech._id}`, {
                  state: {
                    formData: saveFormState(),
                  },
                });
              }}
            >
              View Profile
            </button>
          </div>
        ))}
      </div>

      {selectedTech && (
        <p className="selected-tech">Selected: {selectedTech.name}</p>
      )}

      <button className="btn-glass" onClick={handleBooking}>
        Confirm Booking
      </button>
    </div>
  );
}

export default Booking;