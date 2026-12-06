import { lazy } from 'react';

// Each screen is code-split so the first paint stays fast. Order = journey order.
export const screens = [
  lazy(() => import('./Screen01')),
  lazy(() => import('./Screen02')),
  lazy(() => import('./Screen03')),
  lazy(() => import('./Screen04')),
  lazy(() => import('./Screen05')),
  lazy(() => import('./Screen06')),
  lazy(() => import('./Screen08')),
  lazy(() => import('./Screen09')),
  lazy(() => import('./Screen10')),
  lazy(() => import('./Screen11')),
  lazy(() => import('./Screen12')),
  lazy(() => import('./Screen13')),
  lazy(() => import('./Screen14')),
  lazy(() => import('./Screen15')),
  lazy(() => import('./Screen16')),
  lazy(() => import('./Screen17')),
  lazy(() => import('./Screen18')),
  lazy(() => import('./Screen19')),
  lazy(() => import('./Screen20')),
  lazy(() => import('./Screen21')),
  lazy(() => import('./Screen22')),
  lazy(() => import('./Screen23')),
];
