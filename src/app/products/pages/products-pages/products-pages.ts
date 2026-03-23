import { Component, Inject, PLATFORM_ID, ChangeDetectorRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ProductsToolbar } from '../../components/products-toolbar/products-toolbar';
import { ProductsForm } from '../../components/products-form/products-form';
import { ProductsTable, Product } from '../../components/products-table/products-table';
import { NotificationsDropdownComponent } from '../../../dashboard/components/notifications-dropdown/notifications-dropdown.component';
import { UserDropdownComponent } from '../../../dashboard/components/user-dropdown/user-dropdown.component';

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [
    CommonModule,
    ProductsToolbar,
    ProductsTable,
    ProductsForm,
    NotificationsDropdownComponent,
    UserDropdownComponent,
  ],
  templateUrl: './products-pages.html',
  styleUrls: ['./products-pages.css'],
})
export class ProductsPages {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  selectedProduct: Product = this.getEmptyProduct();
  formMode: 'create' | 'edit' = 'create';
  showForm = false;

  private readonly API_URL = 'http://localhost:5027/api/Producto';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit() {
    if (isPlatformBrowser(this.platformId)) {
      this.loadProducts();
    }
  }

  loadProducts() {
    this.http.get<any>(this.API_URL).subscribe({
      next: (data) => {
        const lista = Array.isArray(data) ? data :
                      Array.isArray(data?.value) ? data.value :
                      Array.isArray(data?.data) ? data.data : [];

        this.products = lista.map((p: any) => ({
          ...p,
          imagenUrl: p.imagen ?? ''
        }));

        this.filteredProducts = [...this.products];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error al cargar productos:', err);
        this.products = [];
        this.filteredProducts = [];
      }
    });
  }

  onSearch(searchTerm: string) {
    if (!searchTerm.trim()) {
      this.filteredProducts = [...this.products];
      return;
    }
    const term = searchTerm.toLowerCase();
    this.filteredProducts = this.products.filter((product) =>
      product.nombre.toLowerCase().includes(term)
    );
  }

  openAddForm() {
    this.formMode = 'create';
    this.selectedProduct = this.getEmptyProduct();
    this.showForm = true;
  }

  openEditForm(product: Product) {
    this.formMode = 'edit';
    this.selectedProduct = { ...product };
    this.showForm = true;
  }

  saveProduct(product: Product) {
    const formData = new FormData();
    formData.append('nombre', product.nombre);
    formData.append('descripcion', product.descripcion);
    formData.append('precio', product.precio.toString());
    formData.append('cantidad', product.cantidad.toString());
    formData.append('margen_ganancia', product.margen_ganancia.toString());
    formData.append('precio_venta', product.precio_venta.toString());
    formData.append('codigo_barras', product.codigo_barras);
    formData.append('tipo_producto', product.tipo_producto);
    formData.append('claveCategoria', product.claveCategoria);
    formData.append('claveUnidadMedida', product.claveUnidadMedida);
    formData.append('claveUnidadVenta', product.claveUnidadVenta);
    formData.append('claveProveedor', product.claveProveedor);
    formData.append('presentacion', product.presentacion ?? '');
    formData.append('caducidad', product.caducidad.toString());
    formData.append('estado', product.estado.toString());

    if (this.formMode === 'create') {
      if (product.imagenFile) {
        formData.append('Imagen', product.imagenFile);
      }
      this.http.post<any>(this.API_URL, formData).subscribe({
        next: (newProduct: any) => {
          this.closeForm();
          this.loadProducts(); // ✅ recarga la lista
        },
        error: (err) => {
          console.error('Error al crear producto:', err);
          console.error('Mensaje:', err.error);
        }
      });
    } else {
      if (product.imagenFile) {
        formData.append('archivoImagen', product.imagenFile);
      }
      this.http.put<any>(`${this.API_URL}/actualizarProducto/${product.claveProducto}`, formData).subscribe({
        next: () => {
          this.closeForm();    // ✅ cierra el modal
          this.loadProducts(); // ✅ recarga la lista
        },
        error: (err) => {
       console.error('Error al actualizar producto:', err);
      console.error('Detalle error:', JSON.stringify(err.error)); // 👈 agrega esta línea
      const mensaje = err.error ?? 'Error al actualizar el producto.';
        }
      });
    }
  }

  deleteProduct(product: Product) {
    if (confirm(`¿Eliminar ${product.nombre}?`)) {
      this.http.delete(`${this.API_URL}/eliminarProducto${product.claveProducto}`).subscribe({
        next: () => {
          this.closeForm();
          this.loadProducts(); // ✅ recarga la lista
        },
        error: (err) => console.error('Error al eliminar producto:', err)
      });
    }
  }

  closeForm() {
    this.showForm = false;
    this.selectedProduct = this.getEmptyProduct();
  }

  private getEmptyProduct(): Product {
    return {
      claveProducto: '',
      nombre: '',
      descripcion: '',
      precio: 0,
      cantidad: 0,
      imagenUrl: '',
      imagenFile: undefined,
      margen_ganancia: 0,
      precio_venta: 0,
      codigo_barras: '',
      tipo_producto: '',
      claveCategoria: '',
      claveUnidadMedida: '',
      claveUnidadVenta: '',
      claveProveedor: '',
      presentacion: '',
      caducidad: false,
      estado: true
    };
  }
}