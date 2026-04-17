import { useNavigate, useLocation } from "react-router-dom";

function TechnicianCard({ technician }) {
  const navigate = useNavigate();
  const location = useLocation();

  // 👉 get selected service from previous page
  const selectedService = location.state?.service || "";

  const handleClick = () => {
    console.log("SELECTED TECH:", technician);

    navigate("/booking", {
      state: {
        technician,
        service: selectedService,
      },
    });
  };

  return (
    <div className="card" onClick={handleClick}>
      <h4>{technician.name}</h4>
      <p>{technician.skills?.join(", ")}</p>
      <p style={{ fontSize: "12px", color: "#aaa" }}>
        {technician.email}
      </p>
    </div>
  );
}

export default TechnicianCard;