// TODO: Create ThemeContext here.
function ThemeLabel({ theme }) {
  // TODO: Read the theme from the context.
  return <p>Theme: {theme}</p>;
}

function Toolbar({ theme }) {
  // TODO: Stop passing theme through here.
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
