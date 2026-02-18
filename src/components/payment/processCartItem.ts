export const processCartItems = (
  response: any,
  setWithAddons: React.Dispatch<React.SetStateAction<any[]>>,
  setWithoutAddons: React.Dispatch<React.SetStateAction<any[]>>,
) => {
  // Filter to only include categories with categoryType === 'service'
  const serviceCategories =
    response.cart.availableCategories?.filter(
      (category: any) => category.categoryType === 'SERVICE' || category.categoryType === 'PACKAGE',
    ) || []

  // Flatten the availableItems from the filtered categories
  const availableItems = serviceCategories.flatMap((category: any) => category.availableItems || [])

  const matchedItems: any[] = []
  const unmatchedItems: any[] = []
  response.cart.selectedItems.forEach((list: any) => {
    const matched = availableItems.some(
      (cartItem: any) => list.item && cartItem && list.item.name === cartItem.name,
    )
    if (matched) {
      matchedItems.push(list)
    } else {
      unmatchedItems.push(list)
    }
  })

  setWithAddons(matchedItems)
  setWithoutAddons(unmatchedItems)
}
