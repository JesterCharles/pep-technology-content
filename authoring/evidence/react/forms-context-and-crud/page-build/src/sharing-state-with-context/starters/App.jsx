// TODO: Create ThemeContext here.
function ThemeLabel({ theme }) {
  // TODO: Read the theme from the context, and drop the theme prop.
  return <p>Theme: {theme}</p>;
}

// TODO: Stop passing theme through here: drop the prop and the theme= below.
function Toolbar({ theme }) {
  return (
    <div>
      <ThemeLabel theme={theme} />
    </div>
  );
}

function App() {
  const [theme, setTheme] = useState('light');
  return (
    <main>
      <button
        onClick={() =>
          setTheme('dark')}>
        Dark
      </button>
      {/* TODO: Provide the theme state
          to everything under here. */}
      <Toolbar theme={theme} />
    </main>
  );
}
