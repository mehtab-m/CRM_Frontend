import { useState } from 'react';
import { Card } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Badge } from '../../components/ui/badge';
import { Search, Plus, Edit, Trash2, Package } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog';
import { useData } from '../../context/DataContext';

export function AdminProducts() {
  const { products } = useData();
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input placeholder="Search products..." className="pl-9 text-sm md:text-base" />
        </div>
        <button
          onClick={() => setShowAddProduct(true)}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg flex items-center justify-center gap-2 text-sm md:text-base"
        >
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
        {products.map((product) => (
          <Card key={product.id} className="p-0 overflow-hidden">
            {product.image ? (
              <div className="w-full h-48 bg-muted relative overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-full h-48 bg-muted flex items-center justify-center">
                <Package className="w-16 h-16 text-muted-foreground opacity-50" />
              </div>
            )}

            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg">{product.name}</h3>
                  <p className="text-muted-foreground text-sm mt-1">{product.category}</p>
                </div>
                <Badge variant={product.status === 'active' ? 'default' : 'destructive'}>
                  {product.status === 'active' ? 'Active' : 'Out of Stock'}
                </Badge>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Price</span>
                  <span>{product.price}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Stock</span>
                  <span className={product.stock === 0 ? 'text-destructive' : ''}>
                    {product.stock} units
                  </span>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setSelectedProduct(product)}
                  className="flex-1 px-3 py-2 bg-secondary rounded-lg hover:bg-accent flex items-center justify-center gap-2"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button className="px-3 py-2 bg-destructive text-destructive-foreground rounded-lg hover:opacity-90">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {(showAddProduct || selectedProduct) && (
        <Dialog open={showAddProduct || !!selectedProduct} onOpenChange={() => {
          setShowAddProduct(false);
          setSelectedProduct(null);
        }}>
          <DialogContent className="max-w-full sm:max-w-md md:max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-base md:text-lg">{selectedProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3 md:space-y-4">
              <div>
                <Label className="text-sm md:text-base">Product Name</Label>
                <Input
                  placeholder="Enter product name"
                  defaultValue={selectedProduct?.name}
                  className="mt-1 text-sm md:text-base"
                />
              </div>
              <div>
                <Label className="text-sm md:text-base">Category</Label>
                <Input
                  placeholder="Enter category"
                  defaultValue={selectedProduct?.category}
                  className="mt-1 text-sm md:text-base"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                <div>
                  <Label className="text-sm md:text-base">Price (PKR )</Label>
                  <Input
                    placeholder="0"
                    defaultValue={selectedProduct?.price?.replace('PKR ', '')}
                    className="mt-1 text-sm md:text-base"
                  />
                </div>
                <div>
                  <Label className="text-sm md:text-base">Stock</Label>
                  <Input
                    type="number"
                    placeholder="0"
                    defaultValue={selectedProduct?.stock}
                    className="mt-1 text-sm md:text-base"
                  />
                </div>
              </div>
              <div>
                <Label className="text-sm md:text-base">Description</Label>
                <textarea
                  className="w-full mt-1 p-2 border rounded-lg bg-input-background min-h-[100px] text-sm md:text-base"
                  placeholder="Enter product description"
                ></textarea>
              </div>

              {/* Product Variants Section */}
              <div className="border-t pt-3 md:pt-4">
                <h4 className="mb-2 md:mb-3 text-sm md:text-base">Product Variants (Optional)</h4>

                <div className="space-y-2 md:space-y-3">
                  <div>
                    <Label className="text-sm md:text-base">Colors</Label>
                    <Input
                      placeholder="e.g., Black, White, Blue (comma separated)"
                      className="mt-1 text-sm md:text-base"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Enter colors separated by commas
                    </p>
                  </div>

                  <div>
                    <Label className="text-sm md:text-base">Sizes</Label>
                    <Input
                      placeholder="e.g., Small, Medium, Large, XL (comma separated)"
                      className="mt-1 text-sm md:text-base"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Enter sizes separated by commas
                    </p>
                  </div>

                  <div>
                    <Label className="text-sm md:text-base">Other Variants</Label>
                    <Input
                      placeholder="e.g., 128GB, 256GB, 512GB (comma separated)"
                      className="mt-1 text-sm md:text-base"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Storage, capacity, or custom variants
                    </p>
                  </div>

                  <div className="p-2 md:p-3 bg-accent rounded-lg">
                    <p className="text-xs md:text-sm">
                      <strong>Example:</strong> iPhone 15 Pro
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Colors: Black, White, Blue, Natural Titanium<br/>
                      Storage: 128GB, 256GB, 512GB, 1TB
                    </p>
                  </div>
                </div>
              </div>

              <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm md:text-base">
                {selectedProduct ? 'Update Product' : 'Add Product'}
              </button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
