import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

export default function GoogleSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get("token");

    if (token) {
      localStorage.setItem("token", token);
      navigate("/dashboard");
    } else {
      alert("Login failed");
      navigate("/");
    }
  }, [navigate, searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center text-lg font-semibold">
      Logging in with Google...
    </div>
  );
}
