import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";

function AuthPage() {
  const [formType, setFormType] = useState("login");

  const leftRef = useRef(null);
  const rightRef = useRef(null);

  useEffect(() => {
    gsap.fromTo(
      leftRef.current,
      { x: -100, opacity: 0 },
      { x: 0, opacity: 1, duration: 1, ease: "power2.out" }
    );
    gsap.fromTo(
      rightRef.current,
      { x: 100, opacity: 0 },
      { x: 0, opacity: 1, duration: 1, ease: "power2.out", delay: 0.2 }
    );
  }, []);

  return (
    <div className="flex flex-col md:flex-row h-screen">
      {/* Left Branding Section */}
      <div
        ref={leftRef}
        className="w-full md:w-1/2 bg-blue-900 text-white flex flex-col justify-center items-center p-10"
      >
        <h1 className="text-4xl font-bold mb-4 text-center md:text-left">Welcome to AuthApp</h1>
        <p className="text-[1.09rem] text-gray-100 text-center md:text-left max-w-md">
          Secure and Modern Authentication
        </p>
        <img
          src="/assets/auth-illustration.svg"
          alt="Illustration"
          className="w-3/4 mt-10 ml-[-155px] hidden md:block"
        />
      </div>

      {/* Right Form Section */}
      <div
        ref={rightRef}
        className="w-full md:w-1/2 flex justify-center items-center bg-white p-6"
      >
        <div className="w-full max-w-md bg-white shadow-xl rounded-xl p-8">
          <div className="flex justify-center gap-4 mb-6">
            <button
              onClick={() => setFormType("login")}
              className={`w-1/2 py-2 font-semibold rounded-md ${formType === "login"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700"
                }`}
            >
              Login
            </button>
            <button
              onClick={() => setFormType("register")}
              className={`w-1/2 py-2 font-semibold rounded-md ${formType === "register"
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-700"
                }`}
            >
              Register
            </button>
          </div>

          {formType === "login" ? <LoginForm /> : <RegisterForm />}
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
