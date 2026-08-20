import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const config = [
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'public_html/**',
      'public/**',
    ],
  },
  ...nextCoreWebVitals,
  ...nextTypescript,
];

export default config;
