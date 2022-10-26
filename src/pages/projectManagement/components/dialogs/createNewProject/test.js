import {
  HvButton,
  HvContainer,
  HvDropdown,
  HvInput,
} from "@hitachivantara/uikit-react-core";
import React, { useRef, useState } from "react";

const countries = [
  { id: "id-1", label: "value 1" },
  { id: "id-2", label: "value 2" },
  { id: "id-3", label: "value 3" },
  { id: "id-4", label: "value 4" },
];

function Test() {
  const [selectedCountries, setSelectedCountries] = useState([]);
  const [stationInputName, setStationInputName] = useState("");
  const [overallDetails, setOverallDetails] = useState([]);

  return (
    <HvContainer>
      {overallDetails.map((e) => (
        <>
          <HvInput placeholder={e.station} />
          <HvDropdown values={[...e.dropDown]}></HvDropdown>
        </>
      ))}
      <HvInput
        onChange={(e) => {
          setStationInputName(e.target.value);
        }}
      ></HvInput>
      <HvDropdown
        values={countries}
        onChange={(data) => {
          console.log(data);
          setSelectedCountries([data]);
        }}
      ></HvDropdown>
      <HvButton
        onClick={() => {
          setOverallDetails([
            ...overallDetails,
            {
              station: stationInputName,
              dropDown: selectedCountries,
            },
          ]);
          setSelectedCountries([]);
          setStationInputName("");
        }}
      >
        {console.log(overallDetails)}
        Add
      </HvButton>
    </HvContainer>
  );
}

export default Test;
