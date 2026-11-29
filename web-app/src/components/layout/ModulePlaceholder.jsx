import PageHeader from './PageHeader.jsx';
import Card from '../ui/Card.jsx';
import Icon from '../ui/Icon.jsx';

// Stand-in page for modules built in later stages.
export default function ModulePlaceholder({ title, icon, description, planned = [] }) {
  return (
    <>
      <PageHeader eyebrow="Scheduled Module" title={title} subtitle={description} />
      <Card ripple>
        <div className="placeholder">
          <div className="placeholder__icon tone-accent">
            <Icon name={icon} size={26} />
          </div>
          <h2 className="card__title">This module is coming in a later stage</h2>
          <p className="muted" style={{ maxWidth: 460, fontSize: 'var(--text-sm)' }}>
            Navigation, access boundaries, and layout scaffolding are already wired for this workspace view.
          </p>
          {planned.length > 0 && (
            <ul className="placeholder__list">
              {planned.map((p) => (
                <li className="placeholder__chip" key={p}>
                  <Icon name="check" size={13} />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>
    </>
  );
}
