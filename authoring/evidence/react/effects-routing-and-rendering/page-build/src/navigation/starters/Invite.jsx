function Invite() {
  const navigate = useNavigate();
  function accept() {
    // TODO: Make Back skip this invite page.
    navigate('/team');
  }
  return (
    <button onClick={accept}>
      Accept invite
    </button>
  );
}
