import { useState } from "react";
import { useNavigate } from "react-router-dom";

function LoginForm() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [showResend, setShowResend] = useState(false); // New state
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setMessage("");
    setShowResend(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setShowResend(false);
    setLoading(true); 

    if (!formData.email || !formData.password) {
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
      const res = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.message || "Login failed");

        // If user is unverified, show resend button
        if (res.status === 403 && data.message.includes("verify")) {
          setShowResend(true);
        }

        setLoading(false);
        return;
      }

      
      localStorage.setItem("token", data.token);
      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setMessage("Something went wrong.");
    }

    setLoading(false); 
  };

  const handleResend = async () => {
    setResendLoading(true); 
    try {
      const res = await fetch("http://localhost:5000/api/resend-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: formData.email }),
      });

      const data = await res.json();
      alert(data.message);
    } catch (err) {
      console.error(err);
      alert("Something went wrong.");
    }
    setResendLoading(false); 
  };


  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <h2 className="text-2xl font-bold text-center">Login</h2>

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
        placeholder="Password"
        className="border p-2 rounded"
        value={formData.password}
        onChange={handleChange}
        required
      />

      <p className="text-sm text-blue-600 text-right">
        <a href="/forgot-password" className="hover:underline">
          Forgot Password?
        </a>
      </p>


      <button
        type="submit"
        className={`bg-blue-600 text-white py-2 rounded hover:bg-blue-700 ${loading && "opacity-50 cursor-not-allowed"}`}
        disabled={loading}
      >
        {loading ? "Logging in..." : "Login"}
      </button>


      <button
        type="button"
        className="bg-red-500 text-white py-2 rounded hover:bg-red-600"
        onClick={() => window.location.href = "http://localhost:5000/auth/google"}
      >
        Continue with Google
      </button>




      {message && (
        <p className="text-center text-sm text-red-600">{message}</p>
      )}

      {showResend && (
        <button
          type="button"
          onClick={handleResend}
          disabled={resendLoading}
          className={`bg-yellow-500 text-white py-1 px-3 rounded hover:bg-yellow-600 mt-2 ${resendLoading ? "opacity-50 cursor-not-allowed" : ""
            }`}
        >
          {resendLoading ? "Sending..." : "Resend Verification Email"}
        </button>

      )}
    </form>
  );
}

export default LoginForm;
