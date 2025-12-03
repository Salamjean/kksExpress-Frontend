function Carousel() {
  return (
    <section
      id="hero"
      className="min-h-screen flex items-center relative bg-gradient-to-br from-gray-50 to-blue-50 overflow-hidden"
    >
      {/* Background pattern */}
      <div
        className="absolute inset-0 opacity-10 bg-cover bg-center"
        style={{
          backgroundImage: "url('/assets/img/bg/abstract-bg-3.webp')",
        }}
      ></div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-16">
          {/* Left Column - Content */}
          <div className="w-full lg:w-1/2">
            <div className="space-y-8">
              {/* Trust Badges */}
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full border border-blue-200 text-sm font-medium">
                  <i className="bi bi-shield-check text-lg"></i>
                  <span>Accredited</span>
                </div>
                <div className="flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full border border-blue-200 text-sm font-medium">
                  <i className="bi bi-clock text-lg"></i>
                  <span>24/7 Emergency</span>
                </div>
                <div className="flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-full border border-blue-200 text-sm font-medium">
                  <i className="bi bi-star-fill text-yellow-500 text-lg"></i>
                  <span>4.9/5 Rating</span>
                </div>
              </div>

              {/* Main Title */}
              <h1 className="text-4xl lg:text-5xl xl:text-6xl font-bold text-gray-900 leading-tight">
                Excellence in{" "}
                <span className="text-blue-600 relative">
                  Healthcare
                  <span className="absolute bottom-0 left-0 w-full h-1 bg-blue-600 rounded-full"></span>
                </span>{" "}
                With Compassionate Care
              </h1>

              {/* Description */}
              <p className="text-xl text-gray-600 leading-relaxed max-w-2xl">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do
                eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut
                enim ad minim veniam, quis nostrud exercitation.
              </p>

              {/* Stats */}
              <div className="flex gap-8">
                <div className="text-center">
                  <h3 className="text-3xl lg:text-4xl font-bold text-blue-600">
                    15+
                  </h3>
                  <p className="text-gray-600 text-sm font-medium mt-1">
                    Years Experience
                  </p>
                </div>
                <div className="text-center">
                  <h3 className="text-3xl lg:text-4xl font-bold text-blue-600">
                    5000+
                  </h3>
                  <p className="text-gray-600 text-sm font-medium mt-1">
                    Patients Treated
                  </p>
                </div>
                <div className="text-center">
                  <h3 className="text-3xl lg:text-4xl font-bold text-blue-600">
                    50+
                  </h3>
                  <p className="text-gray-600 text-sm font-medium mt-1">
                    Medical Experts
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="/appointment"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex items-center justify-center"
                >
                  Book Appointment
                </a>
                <a
                  href="https://www.youtube.com/watch?v=Y7f98aduVJ8"
                  className="border-2 border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white px-8 py-4 rounded-full font-semibold transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex items-center justify-center glightbox"
                >
                  <i className="bi bi-play-circle text-xl mr-2"></i>
                  Watch Our Story
                </a>
              </div>

              {/* Emergency Contact */}
              <div className="bg-white/80 backdrop-blur-sm border border-blue-200 rounded-2xl p-6 max-w-sm">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center">
                    <i className="bi bi-telephone-fill text-xl"></i>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm font-medium">
                      Emergency Hotline
                    </p>
                    <p className="text-gray-900 text-xl font-semibold">
                      +1 (555) 911-2468
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Visual */}
          <div className="w-full lg:w-1/2">
            <div className="relative">
              {/* Main Image */}
              <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="/assets/img/health/staff-10.webp"
                  alt="Modern Healthcare Facility"
                  className="w-full h-[500px] lg:h-[600px] object-cover"
                  onError={(e) => {
                    e.target.src =
                      "https://via.placeholder.com/600x400/007bff/ffffff?text=Healthcare+Team";
                  }}
                />

                {/* Appointment Card */}
                <div className="absolute top-6 right-6 bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-xl max-w-[200px]">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                      <i className="bi bi-calendar-check text-xl"></i>
                    </div>
                    <div>
                      <h6 className="text-gray-900 font-semibold text-sm mb-1">
                        Next Available
                      </h6>
                      <p className="text-gray-700 font-semibold text-sm mb-1">
                        Today 2:30 PM
                      </p>
                      <small className="text-blue-600 text-xs">
                        Dr. Sarah Johnson
                      </small>
                    </div>
                  </div>
                </div>

                {/* Rating Card */}
                <div className="absolute bottom-6 left-6 bg-white/95 backdrop-blur-sm rounded-2xl p-4 shadow-xl text-center min-w-[140px]">
                  <div className="text-yellow-500 text-lg mb-2">
                    <i className="bi bi-star-fill"></i>
                    <i className="bi bi-star-fill"></i>
                    <i className="bi bi-star-fill"></i>
                    <i className="bi bi-star-fill"></i>
                    <i className="bi bi-star-fill"></i>
                  </div>
                  <h6 className="text-gray-900 font-bold text-lg mb-1">
                    4.9/5
                  </h6>
                  <small className="text-gray-500 text-xs">1,234 Reviews</small>
                </div>
              </div>

              {/* Background Elements */}
              <div className="absolute -z-10 inset-0">
                <div className="absolute w-48 h-48 bg-blue-500 rounded-full opacity-10 -top-12 -left-12 animate-float"></div>
                <div className="absolute w-36 h-36 bg-blue-500 rounded-full opacity-10 -bottom-8 -right-8 animate-float delay-1000"></div>
                <div className="absolute w-24 h-24 bg-blue-500 rounded-full opacity-10 top-1/2 -left-6 animate-float delay-500"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Carousel;
