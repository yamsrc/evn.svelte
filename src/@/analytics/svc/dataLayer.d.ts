// GTM dataLayer global — owned by the analytics domain.
declare global {
  interface Window {
    // Events are pushed as objects; gtag commands as the Arguments object.
    dataLayer: (Record<string, unknown> | IArguments)[]
  }
}

export { }
