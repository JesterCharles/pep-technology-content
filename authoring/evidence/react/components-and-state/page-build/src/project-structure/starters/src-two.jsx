// --- src/Header.jsx ---
export default function Header() {
  return <h1>Shop</h1>;
}

export function Nav() {
  return <nav>Menu</nav>;
}

// --- src/App.jsx ---
// TODO: Import Header the way it is exported.
import { Header } from './Header.jsx';
// TODO: Import Nav as exported, from your own file.
import Nav from 'Header.jsx';

export default function App() {
  return (
    <>
      <Header />
      <Nav />
    </>
  );
}
