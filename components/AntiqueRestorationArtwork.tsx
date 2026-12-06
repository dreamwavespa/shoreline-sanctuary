import type { RESTORATION_PROJECTS } from "@/lib/antique-restoration";

export function SalvageArtwork({ project, restored }: { project: typeof RESTORATION_PROJECTS[number]; restored: boolean }) {
  const file = project.artwork;
  const isBell = file === "restored-ships-bell.webp";
  let image = file;
  let size = "200% 100%";
  let position = restored ? "right center" : "left center";
  if (isBell) {
    image = restored ? file : "shipwreck-finds.webp";
    size = restored ? "100% 100%" : "300% 200%";
    position = restored ? "center" : "right bottom";
  }
  if (project.atlas) {
    image = restored ? file : "shipwreck-finds.webp";
    size = restored ? "300% 100%" : "300% 200%";
    position = restored ? project.atlas.restored : project.atlas.salvaged;
  }

  return (
    <span
      aria-hidden="true"
      className="mx-auto my-3 block aspect-square w-full max-w-56 bg-no-repeat"
      style={{
        backgroundImage: `url('/images/Cottage/${image}')`,
        backgroundSize: size,
        backgroundPosition: position,
      }}
    />
  );
}

export function CabinLanternArtwork({ state }: { state: "salvaged" | "unlit" | "lit" }) {
  const position = { salvaged: "left center", unlit: "center", lit: "right center" };
  return (
    <span
      aria-hidden="true"
      className="mx-auto my-3 block aspect-square w-full max-w-56 bg-no-repeat"
      style={{
        backgroundImage: "url('/images/Cottage/cabin-oil-lantern.webp')",
        backgroundSize: "300% 100%",
        backgroundPosition: position[state],
      }}
    />
  );
}

