import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import * as jwt_decode from "jwt-decode";
 

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const [message, setMessage] = useState("Verifying...");
  const [loading, setLoading] = useState(true);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState(false);
  const [decodedEmail, setDecodedEmail] = useState("");
  const token = searchParams.get("token");
  const navigate = useNavigate();

  useEffect(() => {
    const verify = async () => {
      try {
        const decoded = jwt_decode(token);
        setDecodedEmail(decoded.email);
      } catch {
        setDecodedEmail("");
      }

      try {
        const res = await fetch(
          `http://localhost:5000/api/verify-email?token=${token}`
        );
        const text = await res.text();
        setMessage(text);

        if (
          text.toLowerCase().includes("successfully") ||
          text.toLowerCase().includes("already")
        ) {
          setVerified(true);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error(err);
        setMessage("❌ Something went wrong");
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    if (token) verify();
    else {
      setMessage("❌ Missing token");
      setError(true);
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (verified) {
      setTimeout(() => navigate("/email-verified"), 1500);
    } else if (error) {
      setTimeout(() => navigate("/email-verification-failed"), 3000);
    }
  }, [verified, error, navigate]);

  const handleResend = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/resend-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: decodedEmail }),
      });
      const data = await res.json();
      alert(data.message);
    } catch {
      alert("Failed to resend verification email.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="bg-white p-6 rounded shadow text-center max-w-md">
        <h2 className="text-xl font-bold mb-4">Email Verification</h2>

        {loading ? (
          <div className="text-blue-600 font-semibold animate-pulse">
            🔄 Verifying...
          </div>
        ) : (
          <>
            {verified && (
              <div className="text-green-600 text-lg font-semibold animate-bounce">
                ✅ {message}
              </div>
            )}

            {error && (
              <>
                <div className="text-red-600 text-md font-medium mb-4">
                  ⚠️ {message}
                </div>
                {decodedEmail && (
                  <button
                    onClick={handleResend}
                    className="mt-2 px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
                  >
                    Resend Verification Email
                  </button>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
