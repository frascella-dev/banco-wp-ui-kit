// What dist/banco.js takes from WordPress: its React, as the wp-element script gives it.
const el = window.wp.element;
export const { Children, createElement, createPortal, createRoot, Fragment, useEffect, useLayoutEffect, useRef, useState } = el;
