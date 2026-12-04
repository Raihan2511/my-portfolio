import Head from 'next/head';
import Header from '../components/Header';
import About from '../components/About';
import Education from '../components/Education';
import Projects from '../components/Projects';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import { SITE } from '../lib/site';

export default function Home() {
  return (
    <>
      <Head>
        <title>{`${SITE.name} — ML, Deep Learning & LLMs`}</title>
      </Head>

      {/* Desktop: sticky sidebar on the left, scrolling content on the right.
          Mobile: Header renders a fixed top bar and a profile block instead. */}
      <div className="lg:flex">
        <Header />
        <main className="min-w-0 flex-1 px-5 sm:px-8 lg:px-16">
          <div className="mx-auto max-w-3xl">
            <About />
            <Education />
            <Projects />
            <Contact />
            <Footer />
          </div>
        </main>
      </div>
    </>
  );
}
