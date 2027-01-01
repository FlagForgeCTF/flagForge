import React from "react";
import { Triangle } from "react-loader-spinner"; // Using Triangle loader

const Loading = () => {
  return (
    <div className="h-[70vh] flex justify-center items-center">
      <Triangle
        height="64"
        width="64"
        color="#feb201"
        ariaLabel="Loading"
        wrapperStyle={{}}
        wrapperClass="triangle-wrapper"
      />
    </div>
  );
};

export default Loading;
