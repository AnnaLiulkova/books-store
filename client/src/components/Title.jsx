import React from 'react';

const Title = ({ title1, title2, titleStyles, para }) => {
  return (
    <div className={`${titleStyles} flex flex-col items-start`}>
      <h3 className="text-3xl font-bold text-[#0B0035] mb-2">
        {title1} <span className="text-secondary">{title2}</span>
      </h3>
      {para ? (
        <p className="text-sm text-gray-500 max-w-2xl">{para}</p>
      ) : null}
    </div>
  );
};

export default Title;