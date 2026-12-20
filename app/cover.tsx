import type { Item } from "./db";
export function Cover({
  item,
  children,
}: {
  item: Item;
  children?: React.ReactNode;
}) {
  const preset = ["night", "replay", "sunset"].includes(item.cover);
  return (
    <div
      className={"cover " + (preset ? item.cover : "")}
      style={
        preset
          ? undefined
          : {
              background:
                "url(" + JSON.stringify(item.cover) + ") center/cover",
            }
      }
    >
      {children}
    </div>
  );
}
