import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";

type IconName =
  | "home"
  | "timeline"
  | "note"
  | "search"
  | "save"
  | "image"
  | "phone"
  | "test";

type IconProps = {
  name: IconName;
  color?: string;
  size?: number;
  style?: ViewStyle;
};

export function Icon({ name, color = "#111", size = 20, style }: IconProps) {
  const stroke = Math.max(1.5, size / 10);
  const rootStyle = [styles.root, { width: size, height: size }, style];

  if (name === "home") {
    return (
      <View style={rootStyle}>
        <View style={[styles.homeRoof, { borderColor: color, borderWidth: stroke }]} />
        <View style={[styles.homeBase, { borderColor: color, borderWidth: stroke }]} />
      </View>
    );
  }

  if (name === "timeline") {
    return (
      <View style={rootStyle}>
        <View style={[styles.timelineLine, { backgroundColor: color, width: stroke }]} />
        <View style={[styles.timelineDotTop, dotStyle(size, color)]} />
        <View style={[styles.timelineDotMid, dotStyle(size, color)]} />
        <View style={[styles.timelineDotBottom, dotStyle(size, color)]} />
      </View>
    );
  }

  if (name === "note") {
    return (
      <View style={rootStyle}>
        <View style={[styles.notePage, { borderColor: color, borderWidth: stroke }]} />
        <View style={[styles.noteLineOne, { backgroundColor: color, height: stroke }]} />
        <View style={[styles.noteLineTwo, { backgroundColor: color, height: stroke }]} />
      </View>
    );
  }

  if (name === "search") {
    return (
      <View style={rootStyle}>
        <View style={[styles.searchCircle, { borderColor: color, borderWidth: stroke }]} />
        <View style={[styles.searchHandle, { backgroundColor: color, height: stroke }]} />
      </View>
    );
  }

  if (name === "save") {
    return (
      <View style={rootStyle}>
        <View style={[styles.saveBox, { borderColor: color, borderWidth: stroke }]} />
        <View style={[styles.saveTop, { backgroundColor: color }]} />
        <View style={[styles.saveSlot, { backgroundColor: color, height: stroke }]} />
      </View>
    );
  }

  if (name === "image") {
    return (
      <View style={rootStyle}>
        <View style={[styles.imageFrame, { borderColor: color, borderWidth: stroke }]} />
        <View style={[styles.imageSun, dotStyle(size * 0.75, color)]} />
        <View style={[styles.imageHillOne, { borderBottomColor: color }]} />
        <View style={[styles.imageHillTwo, { borderBottomColor: color }]} />
      </View>
    );
  }

  if (name === "phone") {
    return (
      <View style={rootStyle}>
        <View style={[styles.phoneBody, { borderColor: color, borderWidth: stroke }]} />
        <View style={[styles.phoneHome, { backgroundColor: color }]} />
      </View>
    );
  }

  return (
    <View style={rootStyle}>
      <View style={[styles.testTube, { borderColor: color, borderWidth: stroke }]} />
      <View style={[styles.testLiquid, { backgroundColor: color }]} />
    </View>
  );
}

function dotStyle(size: number, color: string): ViewStyle {
  const dotSize = Math.max(4, size / 3.5);
  return {
    width: dotSize,
    height: dotSize,
    borderRadius: dotSize / 2,
    backgroundColor: color
  };
}

const styles = StyleSheet.create({
  root: {
    position: "relative"
  },
  homeRoof: {
    position: "absolute",
    left: "23%",
    top: "12%",
    width: "54%",
    height: "54%",
    transform: [{ rotate: "45deg" }],
    borderRightWidth: 0,
    borderBottomWidth: 0
  },
  homeBase: {
    position: "absolute",
    left: "22%",
    right: "22%",
    bottom: "12%",
    height: "45%",
    borderTopWidth: 0,
    borderRadius: 2
  },
  timelineLine: {
    position: "absolute",
    left: "24%",
    top: "18%",
    bottom: "18%",
    borderRadius: 8
  },
  timelineDotTop: {
    position: "absolute",
    left: "13%",
    top: "12%"
  },
  timelineDotMid: {
    position: "absolute",
    left: "13%",
    top: "39%"
  },
  timelineDotBottom: {
    position: "absolute",
    left: "13%",
    bottom: "12%"
  },
  notePage: {
    position: "absolute",
    left: "18%",
    right: "18%",
    top: "10%",
    bottom: "10%",
    borderRadius: 3
  },
  noteLineOne: {
    position: "absolute",
    left: "30%",
    right: "30%",
    top: "38%",
    borderRadius: 8
  },
  noteLineTwo: {
    position: "absolute",
    left: "30%",
    right: "24%",
    top: "56%",
    borderRadius: 8
  },
  searchCircle: {
    position: "absolute",
    left: "12%",
    top: "10%",
    width: "58%",
    height: "58%",
    borderRadius: 999
  },
  searchHandle: {
    position: "absolute",
    left: "61%",
    top: "66%",
    width: "34%",
    borderRadius: 8,
    transform: [{ rotate: "45deg" }]
  },
  saveBox: {
    position: "absolute",
    left: "14%",
    right: "14%",
    top: "12%",
    bottom: "12%",
    borderRadius: 3
  },
  saveTop: {
    position: "absolute",
    left: "28%",
    right: "28%",
    top: "13%",
    height: "20%",
    borderRadius: 1
  },
  saveSlot: {
    position: "absolute",
    left: "30%",
    right: "30%",
    bottom: "25%",
    borderRadius: 8
  },
  imageFrame: {
    position: "absolute",
    left: "12%",
    right: "12%",
    top: "16%",
    bottom: "16%",
    borderRadius: 3
  },
  imageSun: {
    position: "absolute",
    right: "24%",
    top: "26%"
  },
  imageHillOne: {
    position: "absolute",
    left: "20%",
    bottom: "24%",
    width: 0,
    height: 0,
    borderLeftWidth: 5,
    borderRightWidth: 5,
    borderBottomWidth: 8,
    borderLeftColor: "transparent",
    borderRightColor: "transparent"
  },
  imageHillTwo: {
    position: "absolute",
    right: "20%",
    bottom: "24%",
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderBottomWidth: 10,
    borderLeftColor: "transparent",
    borderRightColor: "transparent"
  },
  phoneBody: {
    position: "absolute",
    left: "25%",
    right: "25%",
    top: "8%",
    bottom: "8%",
    borderRadius: 4
  },
  phoneHome: {
    position: "absolute",
    left: "45%",
    right: "45%",
    bottom: "15%",
    height: "5%",
    borderRadius: 8
  },
  testTube: {
    position: "absolute",
    left: "30%",
    right: "30%",
    top: "10%",
    bottom: "12%",
    borderTopWidth: 0,
    borderRadius: 8
  },
  testLiquid: {
    position: "absolute",
    left: "36%",
    right: "36%",
    bottom: "20%",
    height: "26%",
    borderRadius: 4
  }
});
