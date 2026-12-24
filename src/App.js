import './App.css';
import NavBar from './components/NavBar/navbar';
import Intro from './components/Intro/intro';
import Timeline from './components/Experience/experience';
import Projects from './components/Projects/projects';
import Contact from './components/Contact/contact';
import Footers from './components/Footer/footer';
import Space from './components/Space/space';

function App() {
  return (
    <div className="relative min-h-screen bg-night text-white overflow-x-hidden">
      <Space />

      <div className="relative z-10">
        <NavBar />
        <main>
          <Intro />
          <Timeline />
          <Projects />
          <Contact />
        </main>
        <Footers />
      </div>
    </div>
  );
}

export default App;
