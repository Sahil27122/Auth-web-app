export default function EmailVerificationFailed() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-red-100">
      <div className="bg-white p-6 rounded shadow text-center max-w-md">
        <h2 className="text-2xl font-bold text-red-600 mb-4">❌ Verification Failed</h2>
        <p className="mb-4">This link is invalid or expired. Please request a new one.</p>
        <a
          href="/"
          className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Back to Login
        </a>
      </div>
    </div>
  );
}
