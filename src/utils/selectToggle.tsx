export function toggleSelect(
  itemId: any,
  setSelectedData: React.Dispatch<React.SetStateAction<Set<string>>>,
): void {
  setSelectedData(() => {
    const updatedSet = new Set<string>()
    updatedSet.add(itemId.id) // Add the new selection, replacing the previous one
    return updatedSet
  })
}
