const WAIT_MS = 15_000;

// The browser tries the link, because a web page about a photo looks like a photo link.
export function opensAsPhoto(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const image = new Image();
    const timer = setTimeout(() => resolve(false), WAIT_MS);

    function finish(opened: boolean): void {
      clearTimeout(timer);
      resolve(opened);
    }

    image.onload = () => finish(true);
    image.onerror = () => finish(false);
    image.src = url;
  });
}
