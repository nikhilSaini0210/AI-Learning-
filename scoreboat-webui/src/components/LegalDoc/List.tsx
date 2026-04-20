import { type FC } from "react";

interface Props {
  items: string[];
  ordered?: boolean;
}

const List: FC<Props> = ({ items, ordered = false }) => {
  const ListTag = ordered ? "ol" : "ul";
  const listClass = ordered
    ? "list-decimal list-inside space-y-2 ml-4"
    : "list-disc list-inside space-y-2 ml-4";

  return (
    <ListTag className={listClass}>
      {items.map((item, index) => (
        <li key={index} className="text-gray-700 dark:text-gray-300">
          {item}
        </li>
      ))}
    </ListTag>
  );
};

export default List;
