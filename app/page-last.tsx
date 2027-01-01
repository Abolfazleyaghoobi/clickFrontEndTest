import Header from "./_core/_components/header/Header";
import Hero from "./_core/_components/hero/Hero";
import Footer from "./_core/_components/footer/Footer";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#08090b]">
      <Header />

      <Hero />

      <section className="relative bg-[#08090b] py-24">
        <div className="container mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-sm text-blue font-medium">شروع یادگیری</span>

            <h2 className="mt-3 text-3xl md:text-4xl font-bold text-white">
              دوره‌های محبوب
            </h2>

            <p className="mt-4 text-white/50 max-w-xl mx-auto">
              مهارت‌هایی که برای ورود به دنیای حرفه‌ای توسعه نرم‌افزار به آن‌ها
              نیاز دارید.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((course) => (
              <div
                key={course}
                className="
                  group
                  rounded-2xl
                  border border-white/[0.07]
                  bg-white/[0.025]
                  backdrop-blur-xl
                  p-6
                  transition-all duration-500
                  hover:-translate-y-1
                  hover:border-blue/20
                  hover:bg-white/[0.04]
                  hover:shadow-[0_20px_50px_rgba(0,0,0,0.25)]
                "
              >
                <div className="w-12 h-12 rounded-xl bg-blue/10 flex items-center justify-center text-blue mb-5">
                  {course}
                </div>

                <h3 className="text-xl font-semibold text-white mb-2">
                  دوره {course}
                </h3>

                <p className="text-white/45 leading-relaxed">
                  توضیحات دوره و اطلاعات بیشتر درباره محتوای آموزشی.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
