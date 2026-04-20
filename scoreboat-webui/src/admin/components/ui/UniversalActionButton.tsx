import React from "react";
import Button from "./Button";
import { Edit, Trash2 } from "lucide-react";

interface Props {
  onDelete: () => void;
  onEdit: () => void;
  editTitle: string;
  deleteTitle: string;
}

const UniversalActionButton: React.FC<Props> = ({
  onDelete,
  onEdit,
  editTitle,
  deleteTitle,
}) => {
  return (
    <div className="flex gap-2">
      <Button variant="primary" icon={Edit} onClick={onEdit}>
        {editTitle}
      </Button>

      <Button onClick={onDelete} variant="danger" icon={Trash2}>
        {deleteTitle}
      </Button>
    </div>
  );
};

export default UniversalActionButton;
