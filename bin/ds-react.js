// The design system's previews: React and ReactDOM 18 from the page, in place of WordPress's wp-element.
const R = window.React;
const D = window.ReactDOM;
export const { Children, createElement, Fragment, useEffect, useLayoutEffect, useRef, useState } = R;
export const createPortal = D.createPortal;
export const createRoot = D.createRoot;
