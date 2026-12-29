/* The intro (public/softcap-splash.js), which the page loads before the game */
declare const softCapSplash: {
  /* The logo still has the input. */
  readonly active: boolean;
  /* Fulfilled as soon as the intro is over */
  readonly done: Promise<void>;
};
