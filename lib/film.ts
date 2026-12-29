import { footage } from "./footage";

export type Film = {
  video: HTMLVideoElement;
  texture: WebGLTexture;
  ratio: number;
  live: boolean;
  fresh: boolean;
  watching: boolean;
};

export function createFilms(gl: WebGL2RenderingContext, sources: (string | undefined)[]) {
  const films = new Map<number, Film>();

  const watch = (film: Film) => {
    if (film.watching) return;
    film.watching = true;
    film.video.requestVideoFrameCallback(() => {
      film.watching = false;
      film.fresh = !film.video.paused;
      if (!film.video.paused) watch(film);
    });
  };

  const prepare = (index: number) => {
    const source = sources[index];
    const known = films.get(index);
    if (known || !source || !("requestVideoFrameCallback" in HTMLVideoElement.prototype)) return known;
    const video = document.createElement("video");
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "auto";
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const film = { video, texture, ratio: 1, live: false, fresh: false, watching: false };
    films.set(index, film);
    footage(source).then(
      (url) => {
        if (films.has(index)) video.src = url;
      },
      () => sources.splice(index, 1, undefined),
    );
    return film;
  };

  const roll = (index: number) => {
    const film = prepare(index);
    if (!film || !film.video.src || !film.video.paused) return;
    film.video.play().then(
      () => watch(film),
      () => sources.splice(index, 1, undefined),
    );
  };

  const cutAllExcept = (...kept: number[]) => {
    for (const [index, film] of films) {
      if (kept.includes(index) || (film.video.paused && !film.live)) continue;
      film.video.pause();
      film.video.currentTime = 0;
      film.live = false;
      film.fresh = false;
    }
  };

  const advance = () => {
    let changed = false;
    for (const film of films.values()) {
      if (!film.fresh) continue;
      film.fresh = false;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, film.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, film.video);
      film.ratio = film.video.videoHeight / film.video.videoWidth;
      film.live = true;
      changed = true;
    }
    return changed;
  };

  const dispose = () => {
    for (const film of films.values()) {
      film.video.pause();
      film.video.removeAttribute("src");
      film.video.load();
      gl.deleteTexture(film.texture);
    }
    films.clear();
  };

  return {
    prepare,
    roll,
    cutAllExcept,
    advance,
    dispose,
    playing: (index: number) => {
      const film = films.get(index);
      return film?.live ? film : undefined;
    },
  };
}
