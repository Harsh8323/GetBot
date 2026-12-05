// A faded, generic website skeleton the bot preview sits on top of.
export function GhostSite() {
  return (
    <div className="ghostSite" aria-hidden="true">
      <div className="gNav">
        <i className="gLogo" />
        <span />
        <span />
        <span />
        <i className="gCta" />
      </div>
      <div className="gHero">
        <b />
        <b className="short" />
        <span />
        <span className="short" />
        <i className="gBtn" />
      </div>
      <div className="gCards">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}
