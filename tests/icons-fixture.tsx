import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRightIcon, PinIcon, QuadraIcon, RocketIcon, SearchIcon, SettingsIcon, ZapIcon, ZoomOutIcon, quadraIconGroups, quadraIconNames } from '../src/lib/icons';

function IconFixture() {
  const ref = useRef<SVGSVGElement>(null);
  const [refAttached, setRefAttached] = useState(false);
  const groupedNames = Object.values(quadraIconGroups).flat();
  useEffect(() => setRefAttached(ref.current instanceof SVGSVGElement), []);
  return <main>
    <div data-testid="all-icons">{quadraIconNames.map(name => <QuadraIcon key={name} name={name} aria-label={name} />)}</div>
    <output data-testid="group-coverage">{JSON.stringify({ total: quadraIconNames.length, grouped: groupedNames.length, duplicates: groupedNames.filter((name, index) => groupedNames.indexOf(name) !== index), missing: quadraIconNames.filter(name => !groupedNames.includes(name)), unknown: groupedNames.filter(name => !quadraIconNames.includes(name)) })}</output>
    <SettingsIcon data-testid="settings-icon" />
    <ZapIcon data-testid="zap-icon" />
    <PinIcon data-testid="pin-icon" />
    <RocketIcon data-testid="rocket-icon" />
    <ZoomOutIcon data-testid="zoom-out-icon" />
    <SearchIcon data-testid="decorative" />
    <SearchIcon data-testid="named" aria-label="Search" size={20} />
    <SearchIcon data-testid="titled" title="Find things" />
    <ArrowRightIcon data-testid="ref-icon" ref={ref} className="custom-icon" strokeWidth={2} />
    <output data-testid="ref-status">{String(refAttached)}</output>
  </main>;
}

createRoot(document.getElementById('root')!).render(<IconFixture />);
