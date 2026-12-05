import { ArrowRight, FlaskConical, Sprout } from "lucide-react";
import { Brand, DemoLink } from "./shared";

export default function Landing() {
  return (
    <>
      <header className="landing-nav">
        <div className="container nav-inner">
          <Brand />
          <a className="text-link" href="#/architecture">
            How it works <ArrowRight size={15} />
          </a>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <section className="hero">
          <img
            className="hero-photo"
            src="./solar-field.webp"
            alt="Illustrative solar array in morning light"
            width="2172"
            height="724"
            fetchPriority="high"
          />
          <div className="hero-shade" />
          <div className="container hero-inner">
            <div className="hero-copy">
              <span className="prototype">
                <FlaskConical size={14} /> Phase 1 static demo
              </span>
              <h1>
                Every watt
                <br />
                <span>
                  matters<b className="solar-stop">.</b>
                </span>
              </h1>
              <p>
                See where solar output falls short, what to inspect, and what a
                repair could save.
              </p>
              <div className="hero-actions">
                <DemoLink />
              </div>
            </div>
          </div>
        </section>
        <div className="container">
          <section className="platform" id="platform" tabIndex={-1}>
            <h2>Detect. Diagnose. Recover.</h2>
            <ol className="story-list">
              <li>
                <h3>Spot lost energy</h3>
                <p>
                  Compare a campus’s expected solar generation with its actual
                  output.
                </p>
              </li>
              <li>
                <h3>Find what to inspect</h3>
                <p>
                  See how dust, recurring shade or an inverter trip could
                  explain a shortfall.
                </p>
              </li>
              <li>
                <h3>Check the payback</h3>
                <p>
                  Compare the value of recoverable energy in taka with the cost
                  of maintenance.
                </p>
              </li>
            </ol>
          </section>
          <section className="mission">
            <Sprout size={25} />
            <div>
              <h2>More energy from installed solar</h2>
              <p>
                For campus facilities teams, industrial operators and solar
                service providers. The proposed platform supports SDG target 7.3
                on energy efficiency.
              </p>
            </div>
          </section>
        </div>
      </main>
      <footer className="footer">
        <div className="container">
          <Brand />
          <span>
            BracU_O(n!) <span className="sep">/</span> Aethermind 2026
          </span>
        </div>
      </footer>
    </>
  );
}
