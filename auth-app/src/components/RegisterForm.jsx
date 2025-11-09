import { useState } from "react";

function RegisterForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true); 

    if (!formData.name || !formData.email || !formData.password) {
      setMessage("All fields are required.");
      setLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      setMessage(data.message);

    } catch (err) {
      console.error(err);
      setMessage("Something went wrong.");
    }

    setLoading(false); 
  };


  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <h2 className="text-2xl font-bold text-center">Register</h2>
      <input
        type="text"
        name="name"
        placeholder="Name"
        className="border p-2 rounded"
        value={formData.name}
        onChange={handleChange}
        required
      />
      <input
        type="email"
        name="email"
        placeholder="Email"
        className="border p-2 rounded"
        value={formData.email}
        onChange={handleChange}
        required
      />
      <input
        type="password"
        name="password"
        placeholder="Password (min 6 chars)"
        className="border p-2 rounded"
        value={formData.password}
        onChange={handleChange}
        required
      />
      <input
        type="password"
        name="confirmPassword"
        placeholder="Confirm Password"
        className="border p-2 rounded"
        value={formData.confirmPassword}
        onChange={handleChange}
        required
      />
      <button
        type="submit"
        disabled={loading}
        className={`bg-green-600 text-white py-2 rounded hover:bg-green-700 ${loading ? "opacity-50 cursor-not-allowed" : ""
          }`}
      >
        {loading ? "Registering..." : "Register"}
      </button>

      {message && <p className="text-center text-sm text-red-600">{message}</p>}
    </form>
  );
}

export default RegisterForm;
