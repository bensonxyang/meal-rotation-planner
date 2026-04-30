// styles/AppStyles.ts

import { StyleSheet } from "react-native";
import { AppColors } from "./AppColors";

export const AppStyles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: AppColors.background,
    padding: 16,
    gap: 16,
  },

  card: {
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },

  section: {
    marginTop: 16,
    gap: 4,
  },

  title: {
    color: AppColors.text,
    fontSize: 20,
    fontWeight: "700",
  },

  heading: {
    color: AppColors.text,
    fontSize: 18,
    fontWeight: "600",
  },

  body: {
    color: AppColors.text,
    fontSize: 16,
  },

  loginContainer: {
    flex: 1,
    backgroundColor: AppColors.background,
    justifyContent: "center",
    padding: 16,
  },

  input: {
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: AppColors.text,
    backgroundColor: AppColors.background,
  },

  primaryButton: {
    backgroundColor: AppColors.accent,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonText: {
    color: AppColors.text,
    fontSize: 16,
    fontWeight: "700",
  },

  headerContainer: {
    backgroundColor: AppColors.background,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },

  headerHomeLeft: {
    flex: 1,
    minWidth: 0,
  },

  headerTwoLine: {
    gap: 4,
  },

  headerBreadcrumbRow: {
    flexDirection: "row",
    alignItems: "center",
    minWidth: 0,
  },

  headerMetaEmail: {
    flex: 1,
    minWidth: 0,
    fontSize: 12,
    color: AppColors.subtleText,
  },

  headerTitle: {
    color: AppColors.text,
    fontSize: 20,
    fontWeight: "700",
  },

  headerSubtitle: {
    fontSize: 12,
    color: AppColors.subtleText,
    marginTop: 4,
  },

  headerCurrentPage: {
    color: AppColors.text,
    fontSize: 18,
    fontWeight: "700",
    flexShrink: 1,
    marginLeft: 12,
  },

  headerLink: {
    color: AppColors.accent,
    fontSize: 16,
    fontWeight: "600",
  },

  headerSlash: {
    color: AppColors.mutedText,
    fontSize: 16,
    marginLeft: 12,
  },

  headerAction: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexShrink: 0,
  },

  headerActionText: {
    color: AppColors.accent,
    fontSize: 14,
    fontWeight: "600",
  },

  footerContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: AppColors.background,
    borderTopWidth: 1,
    borderTopColor: AppColors.border,
    paddingHorizontal: 8,
    paddingVertical: 12,
  },

  footerItem: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },

  footerText: {
    color: AppColors.text,
    fontSize: 16,
    fontWeight: "500",
  },

  footerTextActive: {
    color: AppColors.accent,
    fontWeight: "700",
  },

  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  textAction: {
    paddingHorizontal: 4,
    paddingVertical: 2,
  },

  textActionText: {
    color: AppColors.accent,
    fontSize: 16,
    fontWeight: "600",
  },

  detailActionBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
    paddingRight: 4,
  },

  deleteActionText: {
    color: AppColors.dangerText,
    fontSize: 16,
    fontWeight: "600",
  },

  actionGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  formActionRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 16,
  },

  swipeActionInclude: {
    flex: 1,
    backgroundColor: AppColors.swipePositive,
    justifyContent: "center",
    paddingHorizontal: 16,
  },

  swipeActionExclude: {
    flex: 1,
    backgroundColor: AppColors.swipeNeutral,
    justifyContent: "center",
    alignItems: "flex-end",
    paddingHorizontal: 16,
  },

  swipeActionText: {
    color: AppColors.text,
    fontSize: 14,
    fontWeight: "700",
  },

  mealDetailContent: {
    paddingBottom: 16,
  },

  detailActionRow: {
    alignItems: "flex-end",
    marginTop: 8,
    paddingRight: 4,
  },

  compactListContainer: {
    backgroundColor: "transparent",
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: AppColors.border,
  },

  listContainer: {
    flex: 1,
    backgroundColor: AppColors.surface,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: AppColors.border,
  },

  listRow: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderWidth: 0,
    borderColor: AppColors.border,
  },

  listRowIncluded: {
    backgroundColor: AppColors.surface,
  },

  listRowExcluded: {
    backgroundColor: AppColors.rowCompletedSurface,
  },

  listRowTextExcluded: {
    color: AppColors.disabledText,
    fontSize: 16,
  },

  pressedListRow: {
    backgroundColor: AppColors.pressedSurface,
  },

  savingListRow: {
  backgroundColor: AppColors.pressedSurface,
},

rotationViewerRow: {
  flexDirection: "row",
  alignItems: "stretch",
},

rotationCheckboxColumn: {
  backgroundColor: AppColors.surface,
  width: 28,
  alignItems: "center",
  justifyContent: "center",
},

rotationCheckboxSpacer: {
  backgroundColor: AppColors.surface,
  width: 28,
},

rotationCheckboxBox: {
  width: 15,
  height: 15,
  borderWidth: 1,
  borderColor: AppColors.text,
  alignItems: "center",
  justifyContent: "center",
},

rotationCheckboxCheck: {  
  color: AppColors.text,
  fontSize: 12,
  fontWeight: "700",
  lineHeight: 12,
},

rotationViewerRowContent: {
  flex: 1,
},

rotationCheckboxColumnCooked: {
  backgroundColor: AppColors.rowCompletedSurface,
},

rotationViewerRowContentFull: {
  flex: 1,
},

});