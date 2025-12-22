const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
  entry: {
    main: './src/main/index.ts',
    preload: './src/main/preload.ts'
  },
  target: 'electron-main',
  mode: process.env.NODE_ENV || 'development',
  output: {
    path: path.resolve(__dirname, 'dist'),
    filename: '[name].js'
  },
  node: {
    __dirname: false,
    __filename: false
  },
  module: {
    rules: [
      {
        test: /\.ts$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              '@babel/preset-typescript'
            ]
          }
        }
      },
      ...require('./webpack.rules')
    ]
  },
  resolve: {
    extensions: ['.ts', '.js', '.jsx', '.json'],
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  externals: {
    'better-sqlite3': 'commonjs2 better-sqlite3'
  },
  plugins: [
    new CopyPlugin({
      patterns: [
        {
          from: 'src/infrastructure/database/migrations/*.sql',
          to: 'migrations/[name][ext]'
        }
      ]
    })
  ]
};
