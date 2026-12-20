interface PlayerNameInputProps {
  number: 1 | 2;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

function PlayerNameInput({ number, value, onChange }: PlayerNameInputProps) {
  return (
    <label className="player-name">
      <span className="player-name-number" aria-hidden="true">
        {number}
      </span>
      <span className="visually-hidden">Player {number} name</span>
      <input
        type="text"
        name={`player${number}`}
        placeholder={`Player ${number}`}
        autoComplete="off"
        value={value}
        onChange={onChange}
      />
    </label>
  );
}

export default PlayerNameInput;
