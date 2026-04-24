export default function Home() {
  return (
    <div className="flex-1">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-purple-50 py-20 sm:py-32">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Win Exciting <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Contests</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
              Join PrizeLoop to participate in curated contests, win amazing prizes, and be part of a community of winners.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/signup"
                className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-3 text-base font-medium text-white shadow-lg hover:from-blue-700 hover:to-purple-700 transition-all transform hover:-translate-y-1"
              >
                Get Started Free
              </a>
              <a
                href="/login"
                className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-8 py-3 text-base font-medium text-gray-700 shadow-sm hover:bg-gray-50 transition-all"
              >
                Sign In
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              How PrizeLoop Works
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Simple steps to start winning amazing prizes
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 rounded-xl border border-gray-200 bg-gray-50 hover:bg-white hover:shadow-lg transition-all">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-blue-600">1</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Browse Contests</h3>
              <p className="text-gray-600">
                Explore a variety of contests across different categories with exciting prizes.
              </p>
            </div>
            
            <div className="text-center p-6 rounded-xl border border-gray-200 bg-gray-50 hover:bg-white hover:shadow-lg transition-all">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-purple-600">2</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Enter & Participate</h3>
              <p className="text-gray-600">
                Join contests with simple entry requirements and showcase your skills or creativity.
              </p>
            </div>
            
            <div className="text-center p-6 rounded-xl border border-gray-200 bg-gray-50 hover:bg-white hover:shadow-lg transition-all">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-100 to-green-200 flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-green-600">3</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Win Prizes</h3>
              <p className="text-gray-600">
                Winners are selected fairly and prizes are delivered directly to you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
            Ready to Start Winning?
          </h2>
          <p className="text-lg text-gray-700 mb-10 max-w-2xl mx-auto">
            Join thousands of participants who have already won amazing prizes through PrizeLoop.
          </p>
          <a
            href="/signup"
            className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-blue-600 to-purple-600 px-10 py-4 text-lg font-medium text-white shadow-xl hover:from-blue-700 hover:to-purple-700 transition-all transform hover:-translate-y-1 hover:shadow-2xl"
          >
            Create Your Account
          </a>
        </div>
      </section>
    </div>
  );
}
