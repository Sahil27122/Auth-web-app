export default function EmailVerified() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-green-100">
      <div className="bg-white p-6 rounded shadow text-center max-w-md">
        <h2 className="text-2xl font-bold text-green-700 mb-4">✅ Email Verified!</h2>
        <p className="mb-4">You're all set. You can now log in to your account.</p>
        <a
          href="/"
          className="inline-block px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
        >
          Go to Login
        </a>
      </div>
    </div>
  );
}
